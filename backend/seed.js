require("dotenv").config();
const mongoose = require("mongoose");
const Employee = require("./models/Employee");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Seeding data...");

  await Employee.deleteMany({});

  await Employee.insertMany([
    { name: "Ayesha Khan", email: "ayesha@company.com", phone: "0300-1234567", department: "Engineering", role: "Software Engineer", salary: 120000, status: "ACTIVE" },
    { name: "Bilal Ahmed", email: "bilal@company.com", phone: "0321-9876543", department: "Sales", role: "Sales Manager", salary: 150000, status: "ACTIVE" },
    { name: "Sara Malik", email: "sara@company.com", phone: "0333-4455667", department: "HR", role: "HR Executive", salary: 90000, status: "INACTIVE" },
  ]);

  console.log("Seeded 3 employees.");
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
