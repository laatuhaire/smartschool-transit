import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("EmergencyContact", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    full_name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: false },
    relationship: { type: DataTypes.STRING(30), allowNull: false }
}, { tableName: "emergency_contacts", timestamps: false });
