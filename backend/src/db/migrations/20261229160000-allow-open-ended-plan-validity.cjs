'use strict';

/**
 * Approved plans remain effective until a newer plan supersedes them.
 * Therefore effective_until must be nullable for current and draft plans.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('plans', 'effective_until', {
      type: Sequelize.DATEONLY,
      allowNull: true
    });
  },

  async down() {
    throw new Error(
      'This migration cannot be safely reverted: current plans may have a null effective_until.'
    );
  }
};
