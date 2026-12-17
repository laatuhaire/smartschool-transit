import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Trip", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    route_id: { type: DataTypes.INTEGER, allowNull: false },
    driver_id: { type: DataTypes.INTEGER, allowNull: false },
    vehicle_id: { type: DataTypes.INTEGER, allowNull: false },
    trip_date: { type: DataTypes.DATEONLY, allowNull: false },
    state: { type: DataTypes.STRING(20), allowNull: false },
    started_at: { type: DataTypes.DATE, allowNull: true },
    completed_at: { type: DataTypes.DATE, allowNull: true },
    completion_reason: { type: DataTypes.TEXT, allowNull: true }
}, { tableName: "trips", timestamps: false });
