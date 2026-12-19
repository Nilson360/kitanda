const React = require('react');
const { View } = require('react-native');

module.exports = new Proxy(
  { __esModule: true },
  {
    get: (target, prop) => {
      if (prop in target) return target[prop];
      return function MockIcon(props) {
        return React.createElement(View, props);
      };
    },
  },
);
