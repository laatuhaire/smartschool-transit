import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("StudentGuardian", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    guardian_id: { type: DataTypes.INTEGER, allowNull: false },
    relationship: { type: DataTypes.STRING(30), allowNull: false },
    is_primary: { type: DataTypes.BOOLEAN, allowNull: false }
}, { tableName: "student_guardians", timestamps: false });
