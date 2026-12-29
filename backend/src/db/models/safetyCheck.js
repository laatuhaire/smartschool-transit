import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("SafetyCheck", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    trip_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    driver_declared_at: { type: DataTypes.DATE, allowNull: false },
    driver_declared_by: { type: DataTypes.INTEGER, allowNull: false },
    confirmed_by: { type: DataTypes.INTEGER, allowNull: true },
    confirmed_at: { type: DataTypes.DATE, allowNull: true },
    licence_valid: { type: DataTypes.BOOLEAN, allowNull: false },
    inspection_recorded: { type: DataTypes.BOOLEAN, allowNull: false }
}, { tableName: "safety_checks", timestamps: false });
