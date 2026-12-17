'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('school_settings', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      school_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: {
          model: 'schools',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      ride_limit_minutes: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      planning_buffer_percent: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      dwell_seconds: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      earliest_pickup_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      arrival_window_start: {
        type: Sequelize.TIME,
        allowNull: false
      },
      arrival_window_end: {
        type: Sequelize.TIME,
        allowNull: false
      },
      dismissal_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      max_wait_stop_minutes: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      handover_age_limit: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      absence_cutoff_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('school_settings');
  }
};
