import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("StopEvent", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    trip_id: { type: DataTypes.INTEGER, allowNull: false },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false },
    reason: { type: DataTypes.STRING(100), allowNull: true },
    device_time: { type: DataTypes.DATE, allowNull: false },
    server_time: { type: DataTypes.DATE, allowNull: false }
}, { tableName: "stop_events", timestamps: false });
