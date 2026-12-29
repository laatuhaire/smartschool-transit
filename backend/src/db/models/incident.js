import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Incident", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    trip_id: { type: DataTypes.INTEGER, allowNull: false },
    incident_type: { type: DataTypes.STRING(20), allowNull: false },
    reported_by: { type: DataTypes.INTEGER, allowNull: true },
    reported_at: { type: DataTypes.DATE, allowNull: false },
    state: { type: DataTypes.STRING(20), allowNull: false },
    outcome: { type: DataTypes.TEXT, allowNull: true },
    resolved_by: { type: DataTypes.INTEGER, allowNull: true },
    resolved_at: { type: DataTypes.DATE, allowNull: true }
}, { tableName: "incidents", timestamps: false });
