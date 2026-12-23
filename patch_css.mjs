import fs from 'fs';
let css = fs.readFileSync('src/index.css', 'utf8');

const newThemes = `
  [data-theme='ocean'] {
    /* Deep Ocean Blue */
    --theme-bg-deep: #0B162C;
    --theme-bg-panel: #132442;
    --theme-bg-panel2: #1A3159;
    --theme-border-panel: #2A487A;
    --theme-ink: #10192A;
    --theme-parchment: #E8F0FE;
    --theme-gold: #54A3FF;
    --theme-gold-bright: #82C0FF;
    --theme-rubric: #FF6B6B;
    --theme-muted-blue: #A2BBDF;
  }
  
  [data-theme='midnight'] {
    /* Pure Midnight / High Contrast OLED */
    --theme-bg-deep: #000000;
    --theme-bg-panel: #0A0A0A;
    --theme-bg-panel2: #141414;
    --theme-border-panel: #2A2A2A;
    --theme-ink: #000000;
    --theme-parchment: #F0F0F0;
    --theme-gold: #A3A3A3;
    --theme-gold-bright: #FFFFFF;
    --theme-rubric: #FF3333;
    --theme-muted-blue: #808080;
  }
  
  [data-theme='sand'] {
    /* Bright Sand/Day Mode */
    --theme-bg-deep: #F7F5F0;
    --theme-bg-panel: #FFFFFF;
    --theme-bg-panel2: #F0EBE1;
    --theme-border-panel: #E2D9C8;
    --theme-ink: #FFFFFF;
    --theme-parchment: #1A1814;
    --theme-gold: #B8860B;
    --theme-gold-bright: #D4AF37;
    --theme-rubric: #B22222;
    --theme-muted-blue: #6B655A;
  }
}
`;

css = css.replace("  }\n}", "  }\n" + newThemes);
fs.writeFileSync('src/index.css', css);
console.log("Patched index.css with new themes");
