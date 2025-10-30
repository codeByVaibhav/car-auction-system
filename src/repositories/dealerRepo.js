const db = require('../config/db');

const create = (name, email) => db.insert('dealer', { name, email });

const getById = (id) => db.getById('dealer', id);

const getByEmail = (email) => db.find('dealer', (d) => d.email === email);

module.exports = { create, getById, getByEmail };
