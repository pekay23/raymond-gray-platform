const fs = require('fs');
const data = JSON.parse(fs.readFileSync('lint.json', 'utf8'));
let count = 0;
data.forEach(file => {
  if (file.messages.length > 0) {
    console.log(\nFile:  + file.filePath);
    file.messages.forEach(msg => {
      console.log(  Line  + msg.line + :  + msg.message +  [ + msg.ruleId + ]);
      count++;
    });
  }
});
console.log(\nTotal logic issues:  + count);
