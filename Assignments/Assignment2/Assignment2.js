const EventEmitter = require("events");

const student = new EventEmitter();
student.on("login", () => {
    console.log("Student Login Display");
});
student.on("assignment", () => {
    console.log("Assignment Display");
});
student.on("logout", () => {
    console.log("Student Logout Display");
});
student.on("exit", () => {
    console.log("Student Exit Display");
});
student.emit("login");
student.emit("assignment");
student.emit("logout");
student.emit("exit");