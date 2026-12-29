'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.renameColumn(
      'roles',
      'createdAt',
      'created_at'
    );

    await queryInterface.changeColumn('roles', 'name', {
      type: Sequelize.STRING(30),
      allowNull: false,
      unique: true
    });

    await queryInterface.changeColumn('roles', 'description', {
      type: Sequelize.STRING(255),
      allowNull: true
    });

    await queryInterface.addColumn('roles', 'updated_at', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('roles', 'updated_at');

    await queryInterface.changeColumn('roles', 'description', {
      type: Sequelize.TEXT,
      allowNull: true
    });

    await queryInterface.changeColumn('roles', 'name', {
      type: Sequelize.STRING(50),
      allowNull: false,
      unique: true
    });

    await queryInterface.renameColumn(
      'roles',
      'created_at',
      'createdAt'
    );
  }
};
