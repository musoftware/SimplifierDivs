import * as vscode from 'vscode';
import { simplifyHtml, defaultOptions } from './simplifier';
import { MatchMode, DuplicateAction, SimplifierOptions } from './types';

export function activate(context: vscode.ExtensionContext) {
  function getConfig(): SimplifierOptions {
    const config = vscode.workspace.getConfiguration('htmlSimplifier');
    return {
      mode: config.get<MatchMode>('mode', defaultOptions.mode),
      action: config.get<DuplicateAction>('action', defaultOptions.action),
      keepCount: config.get<number>('keepCount', defaultOptions.keepCount),
      ignoreTags: config.get<string[]>('ignoreTags', defaultOptions.ignoreTags)
    };
  }

  async function executeSimplification(customAction?: DuplicateAction) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage('HTML Simplifier: Please open an HTML file first.');
      return;
    }

    const document = editor.document;
    if (document.languageId !== 'html' && !document.fileName.endsWith('.html') && !document.fileName.endsWith('.htm')) {
      const proceed = await vscode.window.showWarningMessage(
        'The active file is not marked as HTML. Do you still want to run HTML Simplifier?',
        'Yes',
        'No'
      );
      if (proceed !== 'Yes') {
        return;
      }
    }

    const currentConfig = getConfig();
    const actionToUse = customAction || currentConfig.action;
    const options: SimplifierOptions = {
      ...currentConfig,
      action: actionToUse
    };

    const selection = editor.selection;
    const isSelectionMode = !selection.isEmpty;

    const sourceText = isSelectionMode ? document.getText(selection) : document.getText();

    try {
      const result = simplifyHtml(sourceText, options);

      if (result.duplicatesFound === 0) {
        vscode.window.showInformationMessage(
          `HTML Simplifier (${options.mode}): No duplicate sibling elements found.`
        );
        return;
      }

      await editor.edit((editBuilder) => {
        if (isSelectionMode) {
          editBuilder.replace(selection, result.html);
        } else {
          const fullRange = new vscode.Range(
            document.positionAt(0),
            document.positionAt(sourceText.length)
          );
          editBuilder.replace(fullRange, result.html);
        }
      });

      const actionDesc =
        options.action === 'remove'
          ? 'removed'
          : options.action === 'comment'
          ? 'commented out'
          : 'summarized with comments';

      vscode.window.showInformationMessage(
        `HTML Simplifier: ${result.duplicatesFound} duplicate element(s) ${actionDesc} across ${result.containersModified} container(s)!`
      );
    } catch (err: any) {
      vscode.window.showErrorMessage(`HTML Simplifier Error: ${err?.message || err}`);
    }
  }

  // 1. Main simplify command (Remove duplicates & keep first)
  const simplifyDisposable = vscode.commands.registerCommand('html-simplifier.simplify', () => {
    executeSimplification('remove');
  });

  // 2. Comment duplicates command
  const commentDisposable = vscode.commands.registerCommand('html-simplifier.commentDuplicates', () => {
    executeSimplification('comment');
  });

  // 3. Summary comment duplicates command
  const summaryCommentDisposable = vscode.commands.registerCommand(
    'html-simplifier.summaryCommentDuplicates',
    () => {
      executeSimplification('summaryComment');
    }
  );

  // 4. Change mode quick pick command
  const changeModeDisposable = vscode.commands.registerCommand('html-simplifier.changeMode', async () => {
    const config = vscode.workspace.getConfiguration('htmlSimplifier');
    const currentMode = config.get<string>('mode', 'class+tag');

    const selected = await vscode.window.showQuickPick(
      [
        {
          label: 'class+tag (Recommended)',
          description: 'Match elements with same tag & classes (e.g. .product-card)',
          mode: 'class+tag' as MatchMode
        },
        {
          label: 'tagOnly',
          description: 'Aggressive: match elements with same tag (e.g. all duplicate <div>s)',
          mode: 'tagOnly' as MatchMode
        },
        {
          label: 'strict',
          description: 'Strict: match elements with identical tag and all attributes',
          mode: 'strict' as MatchMode
        }
      ],
      {
        placeHolder: `Current mode: ${currentMode}. Choose duplicate detection mode:`
      }
    );

    if (selected) {
      await config.update('mode', selected.mode, vscode.ConfigurationTarget.Global);
      vscode.window.showInformationMessage(`HTML Simplifier: Mode updated to "${selected.mode}".`);
    }
  });

  context.subscriptions.push(
    simplifyDisposable,
    commentDisposable,
    summaryCommentDisposable,
    changeModeDisposable
  );
}

export function deactivate() {}
