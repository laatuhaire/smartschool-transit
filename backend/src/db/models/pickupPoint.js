import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("PickupPoint", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING(150), allowNull: false },
    latitude: { type: DataTypes.DOUBLE, allowNull: false },
    longitude: { type: DataTypes.DOUBLE, allowNull: false },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: "pickup_points", timestamps: false });
