import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Route", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    plan_id: { type: DataTypes.INTEGER, allowNull: false },
    vehicle_id: { type: DataTypes.INTEGER, allowNull: false },
    seats_used: { type: DataTypes.INTEGER, allowNull: false },
    distance_km: { type: DataTypes.DOUBLE, allowNull: false },
    estimated_minutes: { type: DataTypes.INTEGER, allowNull: false },
    estimated_fuel_l: { type: DataTypes.DOUBLE, allowNull: false }
}, { tableName: "routes", timestamps: false });
