require("dotenv").config();

const express = require("express");

const app = express();

app.use(express.json());

app.use("/auth",
    require("./routes/authRoutes")
);

app.listen(process.env.PORT, () => {
    console.log(
        `Auth Service ejecutándose en puerto ${process.env.PORT}`
    );
});