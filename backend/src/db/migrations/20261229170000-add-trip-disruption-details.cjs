'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('incidents', 'description', {
      type: Sequelize.TEXT,
      allowNull: true
    });
    await queryInterface.addColumn('incidents', 'estimated_delay_minutes', {
      type: Sequelize.INTEGER,
      allowNull: true
    });
    await queryInterface.addColumn('incidents', 'guardian_message', {
      type: Sequelize.TEXT,
      allowNull: true
    });
    await queryInterface.addColumn('incidents', 'replacement_vehicle_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'vehicles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
    await queryInterface.addColumn('incidents', 'replacement_driver_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'drivers', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('incidents', 'replacement_driver_id');
    await queryInterface.removeColumn('incidents', 'replacement_vehicle_id');
    await queryInterface.removeColumn('incidents', 'guardian_message');
    await queryInterface.removeColumn('incidents', 'estimated_delay_minutes');
    await queryInterface.removeColumn('incidents', 'description');
  }
};
