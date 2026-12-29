import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("Consent", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    guardian_id: { type: DataTypes.INTEGER, allowNull: false },
    form_reference: { type: DataTypes.STRING(100), allowNull: false },
    given_at: { type: DataTypes.DATE, allowNull: false },
    withdrawn_at: { type: DataTypes.DATE, allowNull: true }
}, { tableName: "consents", timestamps: false });
