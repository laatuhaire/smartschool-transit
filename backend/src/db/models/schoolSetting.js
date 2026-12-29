import { DataTypes } from "sequelize";

export default (sequelize) => sequelize.define("SchoolSetting", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    school_id: { type: DataTypes.INTEGER, allowNull: false },
    ride_limit_minutes: { type: DataTypes.INTEGER, allowNull: false },
    planning_buffer_percent: { type: DataTypes.INTEGER, allowNull: false },
    dwell_seconds: { type: DataTypes.INTEGER, allowNull: false },
    earliest_pickup_time: { type: DataTypes.TIME, allowNull: false },
    arrival_window_start: { type: DataTypes.TIME, allowNull: false },
    arrival_window_end: { type: DataTypes.TIME, allowNull: false },
    dismissal_time: { type: DataTypes.TIME, allowNull: false },
    max_wait_stop_minutes: { type: DataTypes.INTEGER, allowNull: false },
    handover_age_limit: { type: DataTypes.INTEGER, allowNull: false },
    absence_cutoff_time: { type: DataTypes.TIME, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: "school_settings", timestamps: false });
