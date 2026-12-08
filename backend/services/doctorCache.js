const NodeCache = require('node-cache');

const DOCTORS_LIST_KEY = 'doctors:all';

// 60-second TTL as required by Task 5(a)
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

const getDoctorsCache = () => cache.get(DOCTORS_LIST_KEY);

const setDoctorsCache = (doctors) => cache.set(DOCTORS_LIST_KEY, doctors, 60);

const invalidateDoctorsCache = () => cache.del(DOCTORS_LIST_KEY);

module.exports = {
  DOCTORS_LIST_KEY,
  getDoctorsCache,
  setDoctorsCache,
  invalidateDoctorsCache,
};
