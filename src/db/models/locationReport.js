import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("LocationReport", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    trip_id: { type: DataTypes.INTEGER, allowNull: false },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.STRING(40), allowNull: false },
    latitude: { type: DataTypes.DOUBLE, allowNull: false },
    longitude: { type: DataTypes.DOUBLE, allowNull: false },
    state: { type: DataTypes.STRING(20), allowNull: false }
}, { tableName: "location_reports", timestamps: false });
