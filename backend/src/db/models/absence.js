import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Absence", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    absence_date: { type: DataTypes.DATEONLY, allowNull: false },
    recorded_by: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: "absences", timestamps: false });
