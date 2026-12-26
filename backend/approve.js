// Approves a psychologist so they can read reports.
// Usage: node approve.js their@email.com            (add "remove" at the end to undo)
require("dotenv").config();
const mongoose = require("mongoose");
const users = require("./model/signUp.js");

const [email, action] = process.argv.slice(2);

const run = async () => {
  if (!email) throw new Error("Usage: node approve.js their@email.com");
  await mongoose.connect(process.env.Mongo_Url);
  const user = await users.findOne({ email });
  if (!user) throw new Error("No user has that email");
  if (user.role === "Client") throw new Error("That user is a client, not a psychologist");
  await users.updateOne({ _id: user._id }, { $set: { approved: action !== "remove" } });
  console.log(user.fullname + (action === "remove" ? " is no longer approved" : " is approved"));
};

run()
  .catch((error) => {
    console.log(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
