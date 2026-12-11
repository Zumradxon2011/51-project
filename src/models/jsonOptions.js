// Shared toJSON settings: hide Mongo internals (_id, __v) so the API
// keeps returning the same numeric `id` shape the client already uses.
module.exports = {
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.password;
    return ret;
  }
};
