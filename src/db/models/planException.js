import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("PlanException", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    plan_id: { type: DataTypes.INTEGER, allowNull: false },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.TEXT, allowNull: false },
    approved_by: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: "plan_exceptions", timestamps: false });
