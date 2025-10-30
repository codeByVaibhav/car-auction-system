const db = require('../config/db');

const create = (make, model, year) => {
  return db.insert('car', { make, model, year });
};

const getById = (id) => db.getById('car', id);

module.exports = { create, getById };
