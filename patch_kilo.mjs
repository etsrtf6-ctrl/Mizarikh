import fs from 'fs';
let code = fs.readFileSync('src/server/universalAiProvider.ts', 'utf8');

const targetStr = `      if (!response.ok) {
        const errText = await response.text();
        console.warn(\`Kilo Gateway API returned status \${response.status}: \${errText}. Routing to resilient fallback...\`);
        // If Kilo gateway endpoint is unreachable, fallback to free OpenRouter model
        return await this.callOpenRouter('deepseek/deepseek-r1:free', options);
      }

      return await this.consumeSSEStream(response, options, 'kilo', effectiveModel);
    } catch (kiloErr: any) {
      console.warn(\`Kilo Gateway fetch exception: \${kiloErr.message}. Falling back to OpenRouter free tier...\`);
      return await this.callOpenRouter('deepseek/deepseek-r1:free', options);
    }`;

const replaceStr = `      if (!response.ok) {
        const errText = await response.text();
        throw new Error(\`Kilo Gateway API error (\${response.status}): \${errText}\`);
      }

      return await this.consumeSSEStream(response, options, 'kilo', effectiveModel);
    } catch (kiloErr: any) {
      throw new Error(\`Kilo Gateway fetch exception: \${kiloErr.message}\`);
    }`;

if(code.includes(targetStr)) {
    code = code.replace(targetStr, replaceStr);
    fs.writeFileSync('src/server/universalAiProvider.ts', code);
    console.log("Patched callKilo successfully");
} else {
    console.log("Failed to find target string in universalAiProvider.ts");
}
