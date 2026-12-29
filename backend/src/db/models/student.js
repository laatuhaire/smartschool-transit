import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Student", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    school_id: { type: DataTypes.INTEGER, allowNull: false },
    full_name: { type: DataTypes.STRING(150), allowNull: false },
    class_name: { type: DataTypes.STRING(30), allowNull: false },
    age_group: { type: DataTypes.STRING(20), allowNull: false },
    ride_limit_minutes: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: "students", timestamps: false });
