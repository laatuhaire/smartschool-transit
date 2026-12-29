import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Driver", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    licence_number: { type: DataTypes.STRING(50), allowNull: false },
    licence_expiry: { type: DataTypes.DATEONLY, allowNull: false },
    verification_status: { type: DataTypes.STRING(20), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: "drivers", timestamps: false });
