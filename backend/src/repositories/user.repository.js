const { User } = require('../models/User');

class UserRepository {
  async findById(id, select = '') {
    return User.findById(id).select(select);
  }

  async findByEmail(email, select = '') {
    return User.findOne({ email: email.toLowerCase() }).select(select);
  }

  async create(data) {
    return User.create(data);
  }

  async update(id, data) {
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 10, sort = { createdAt: -1 } } = options;
    const [users, total] = await Promise.all([
      User.find(filter).skip(skip).limit(limit).sort(sort),
      User.countDocuments(filter),
    ]);
    return { users, total };
  }

  async deleteById(id) {
    return User.findByIdAndDelete(id);
  }
}

module.exports = new UserRepository();
