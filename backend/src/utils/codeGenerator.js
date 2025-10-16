const Teacher = require('../models/Teacher');
const TeacherPosition = require('../models/TeacherPosition');

function randomNumericString(length = 10) {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

async function generateUniqueTeacherCode() {
  let code;
  do {
    code = randomNumericString(10);
  } while (await Teacher.exists({ code }));
  return code;
}

async function generateUniquePositionCode(length = 6) {
  let code;
  do {
    code = randomNumericString(length);
  } while (await TeacherPosition.exists({ code }));
  return code;
}

module.exports = { randomNumericString, generateUniqueTeacherCode, generateUniquePositionCode };
