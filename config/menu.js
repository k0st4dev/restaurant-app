const { get } = require("mongoose");

const baseMenu = [
  { slug: "/stores", title: "Stores" },
  { slug: "/tags", title: "Tags" },
  { slug: "/top", title: "Top" },
  { slug: "/add", title: "Add" },
];

function getMenuForRole(role = "guest") {
  if (role === "admin") {
    return [...baseMenu, { slug: "/admin", title: "Admin Panel" }];
  }
  if (role === "user") {
    return baseMenu;
  }
  return baseMenu.filter((item) => item.slug !== "/add");
}

module.exports = getMenuForRole;
