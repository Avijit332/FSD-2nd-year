
const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/studentDB')
.then(async () => {
    console.log("MongoDB Connected");

    const studentSchema = new mongoose.Schema({
        name: String,
        rollNo: Number,
        course: String,
        age: Number
    });

    const Student = mongoose.model('Student', studentSchema);

    const students = [
        {
            name: "Avijit Singh",
            rollNo: 101,
            course: "BTech CSE",
            age: 19
        },
        {
            name: "Rahul Sharma",
            rollNo: 102,
            course: "BTech CSE",
            age: 20
        }
    ];

    await Student.insertMany(students);

    console.log("Two students added successfully");

    await mongoose.disconnect();
})
.catch(err => console.log(err));
