'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.renameColumn(
      'safety_checks',
      'confirmed_by',
      'driver_declared_by'
    );

    await queryInterface.addColumn('safety_checks', 'confirmed_by', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('safety_checks', 'confirmed_by');
    await queryInterface.renameColumn(
      'safety_checks',
      'driver_declared_by',
      'confirmed_by'
    );
  }
};
