
const app = require('./api/app');
const PORT = 4000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Test it: curl http://localhost:${PORT}/todos`);
});
