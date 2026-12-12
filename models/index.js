const sequelize = require('../config/db');
const User = require('./User');
const Student = require('./Student');
const Course = require('./Course');
const Enrollment = require('./Enrollment');
const Payment = require('./Payment');
const Request = require('./Request');

User.hasOne(Student); Student.belongsTo(User);
Student.hasMany(Enrollment); Enrollment.belongsTo(Student);
Course.hasMany(Enrollment); Enrollment.belongsTo(Course);
Student.hasMany(Payment); Payment.belongsTo(Student);
Student.hasMany(Request); Request.belongsTo(Student);

module.exports = { sequelize, User, Student, Course, Enrollment, Payment, Request };
