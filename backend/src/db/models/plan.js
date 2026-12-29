import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Plan", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    school_id: { type: DataTypes.INTEGER, allowNull: false },
    direction: { type: DataTypes.STRING(10), allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false },
    effective_from: { type: DataTypes.DATEONLY, allowNull: false },
    effective_until: { type: DataTypes.DATEONLY, allowNull: true },
    is_valid: { type: DataTypes.BOOLEAN, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: "plans", timestamps: false });
