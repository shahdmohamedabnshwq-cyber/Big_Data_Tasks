const mongoose = require("mongoose");

const MONGO_URI = "mongodb://127.0.0.1:27017/university_db";


const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, min: 15, max: 60 },
    email: { type: String, required: true, unique: true, lowercase: true },
    department: { type: String, default: "General" },
    gpa: { type: Number, min: 0, max: 4 },
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema);


async function createStudent(data) {
  const student = await Student.create(data);
  console.log(" Created:", student.toObject());
  return student;
}


async function readStudents(filter = {}) {
  const students = await Student.find(filter);
  console.log(` Found ${students.length} student(s):`);
  students.forEach((s) => console.log("  -", s.name, "|", s.email, "| GPA:", s.gpa));
  return students;
}


async function readStudentById(id) {
  const student = await Student.findById(id);
  console.log(" Student by ID:", student ? student.toObject() : "Not found");
  return student;
}


async function updateStudent(id, updates) {
  const updated = await Student.findByIdAndUpdate(id, updates, {
    new: true, 
    runValidators: true, 
  });
  console.log("  Updated:", updated ? updated.toObject() : "Not found");
  return updated;
}

async function deleteStudent(id) {
  const deleted = await Student.findByIdAndDelete(id);
  console.log("  Deleted:", deleted ? deleted.name : "Not found");
  return deleted;
}


async function main() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(" Connected to MongoDB");

    
    await Student.deleteMany({});

  
    const s1 = await createStudent({
      name: "Ahmed Ali",
      age: 20,
      email: "ahmed@example.com",
      department: "Computer Science",
      gpa: 3.4,
    });
    await createStudent({
      name: "Sara Hassan",
      age: 21,
      email: "sara@example.com",
      department: "Information Systems",
      gpa: 3.8,
    });

    
    await readStudents();
    await readStudentById(s1._id);
    await readStudents({ gpa: { $gte: 3.5 } }); 

    await updateStudent(s1._id, { gpa: 3.7, department: "Data Science" });

    await deleteStudent(s1._id);

    await readStudents();
  } catch (err) {
    console.error(" Error:", err.message);
  } finally {
    await mongoose.connection.close();
    console.log(" Connection closed");
  }
}

main();
