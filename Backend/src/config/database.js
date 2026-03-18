const mongoose = require("mongoose")



async function connectToDB() {

    try {
        await mongoose.connect(
            process.env.MONGO_URI,
            process.env.MONGO_DB_NAME ? { dbName: process.env.MONGO_DB_NAME } : undefined
        )

        console.log(`Connected to Database (${mongoose.connection.name})`)
    }
    catch (err) {
        console.log(err)
    }
}

module.exports = connectToDB