document.addEventListener("DOMContentLoaded", () => {
    const machine = window.MACHINE_CONFIG || {};
    console.log(`GCOERC's MachineLens - ${machine.id || "MACHINE"} loaded successfully.`);
});
