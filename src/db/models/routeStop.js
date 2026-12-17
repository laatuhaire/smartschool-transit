import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("RouteStop", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    route_id: { type: DataTypes.INTEGER, allowNull: false },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    sequence_number: { type: DataTypes.INTEGER, allowNull: false },
    latitude: { type: DataTypes.DOUBLE, allowNull: false },
    longitude: { type: DataTypes.DOUBLE, allowNull: false },
    planned_time: { type: DataTypes.TIME, allowNull: false },
    planned_ride_minutes: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: "route_stops", timestamps: false });
