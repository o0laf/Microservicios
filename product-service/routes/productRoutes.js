const express = require("express");

const router = express.Router();

const authMiddleware =
    require("../middleware/authMiddleware");

router.get(
    "/products",
    authMiddleware,
    (req, res) => {

        res.json({
            message: "Acceso permitido",
            user: req.user,
            products: [
                {
                    id: 1,
                    name: "Notebook"
                },
                {
                    id: 2,
                    name: "Mouse"
                }
            ]
        });

    }
);

module.exports = router;