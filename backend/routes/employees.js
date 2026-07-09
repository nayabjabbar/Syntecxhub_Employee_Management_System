const express = require("express");
const { body, validationResult } = require("express-validator");
const Employee = require("../models/Employee");

const router = express.Router();

const employeeValidation = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("A valid email is required."),
  body("phone")
    .matches(/^[0-9+\-\s()]{7,20}$/)
    .withMessage("A valid phone number is required."),
  body("department").trim().notEmpty().withMessage("Department is required."),
  body("role").trim().notEmpty().withMessage("Role is required."),
  body("salary")
    .isFloat({ min: 0 })
    .withMessage("Salary must be a positive number."),
  body("status")
    .optional()
    .isIn(["ACTIVE", "INACTIVE"])
    .withMessage("Status must be ACTIVE or INACTIVE."),
];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

// GET /api/employees?search=&page=&limit=
router.get("/", async (req, res) => {
  try {
    const { search = "" } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { department: { $regex: search, $options: "i" } },
            { role: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Employee.countDocuments(filter),
    ]);

    res.json({
      data: employees,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch employees." });
  }
});

// GET /api/employees/:id
router.get("/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found." });
    }
    res.json(employee);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch employee." });
  }
});

// POST /api/employees
router.post("/", employeeValidation, handleValidation, async (req, res) => {
  try {
    const { name, email, phone, department, role, salary, status } = req.body;

    const existing = await Employee.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: "An employee with this email already exists." });
    }

    const employee = await Employee.create({
      name,
      email,
      phone,
      department,
      role,
      salary,
      status: status || "ACTIVE",
    });
    res.status(201).json(employee);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create employee." });
  }
});

// PUT /api/employees/:id
router.put("/:id", employeeValidation, handleValidation, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, department, role, salary, status } = req.body;

    const duplicate = await Employee.findOne({
      email: email.toLowerCase(),
      _id: { $ne: id },
    });
    if (duplicate) {
      return res.status(409).json({ error: "Another employee already uses this email." });
    }

    const employee = await Employee.findByIdAndUpdate(
      id,
      { name, email, phone, department, role, salary, status },
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({ error: "Employee not found." });
    }
    res.json(employee);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update employee." });
  }
});

// DELETE /api/employees/:id
router.delete("/:id", async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found." });
    }
    res.json({ message: "Employee deleted successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete employee." });
  }
});

module.exports = router;
