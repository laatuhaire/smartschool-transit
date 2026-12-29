import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Vehicle", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    school_id: { type: DataTypes.INTEGER, allowNull: false },
    plate_number: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(100) },
    passenger_seats: { type: DataTypes.INTEGER, allowNull: false },
    km_per_litre: { type: DataTypes.DOUBLE, allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: "vehicles", timestamps: false });
