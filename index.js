
require("dotenv").config();
const app = require("./app");

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET_KEY) {
    console.error("Please add JWT_SECRET_KEY to your .env file");
}

if (!process.env.MONGO_URI) {
    console.error("WARNING: MONGO_URI is not set in environment variables!");
}

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`JWT_SECRET_KEY: ${process.env.JWT_SECRET_KEY ? 'Set ✓' : 'Missing ✗'}`);
});
