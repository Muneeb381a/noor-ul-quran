const crypto = require('crypto');
const User = require('../models/User');
const Link = require('../models/Link');
const HifzLog = require('../models/HifzLog');
const { httpError, parseId } = require('../utils/httpError');

// A teacher's code is entered by students; a student's code is entered by parents
exports.getInviteCode = async (req, res, next) => {
  try {
    const code = crypto.randomBytes(5).toString('hex').toUpperCase();
    const result = await User.ensureInviteCode(req.user.id, code);
    if (!result.rows.length) throw httpError(404, 'User not found');
    res.json({ invite_code: result.rows[0].invite_code });
  } catch (err) { next(err); }
};

const findByCode = async (code, role) => {
  const clean = String(code || '').trim().toUpperCase();
  const result = clean ? await User.findByInviteCode(clean, role) : { rows: [] };
  if (!result.rows.length) throw httpError(404, 'Invalid code');
  return result.rows[0];
};

exports.getStudents = async (req, res, next) => {
  try {
    const result = await Link.students(req.user.id);
    res.json(result.rows);
  } catch (err) { next(err); }
};

exports.getChildren = async (req, res, next) => {
  try {
    const result = await Link.children(req.user.id);
    res.json(result.rows);
  } catch (err) { next(err); }
};

exports.getChildLogs = async (req, res, next) => {
  try {
    const childId = parseId(req.params.id);
    const link = await Link.isChild(req.user.id, childId);
    if (!link.rows.length) throw httpError(404, 'Child not found');
    const result = await HifzLog.findByStudent(childId, 20, 0);
    res.json(result.rows);
  } catch (err) { next(err); }
};

exports.linkChild = async (req, res, next) => {
  try {
    const child = await findByCode(req.body?.code, 'student');
    await Link.addChild(req.user.id, child.id);
    res.status(201).json(child);
  } catch (err) { next(err); }
};

exports.joinTeacher = async (req, res, next) => {
  try {
    const teacher = await findByCode(req.body?.code, 'teacher');
    await Link.addStudent(teacher.id, req.user.id);
    res.status(201).json(teacher);
  } catch (err) { next(err); }
};

exports.getConnections = async (req, res, next) => {
  try {
    const result = await Link.connections(req.user.id);
    res.json(result.rows);
  } catch (err) { next(err); }
};

exports.removeConnection = async (req, res, next) => {
  try {
    const { type } = req.params;
    if (type !== 'teacher' && type !== 'parent') throw httpError(404, 'Not found');
    const id = parseId(req.params.id);
    await (type === 'teacher' ? Link.removeTeacher : Link.removeParent)(req.user.id, id);
    res.status(204).end();
  } catch (err) { next(err); }
};
