
export function initializeDemoData() {
  const existingUsers = localStorage.getItem("users");
  
  if (!existingUsers) {
    const demoUsers = [
      {},
      {}
    ];
    localStorage.setItem("users", JSON.stringify(demoUsers));
  }
}
