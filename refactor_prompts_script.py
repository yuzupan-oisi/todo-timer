
import os
import re
import subprocess

def refactor_prompts():
    """
    promptsディレクトリ内の連番付きマークダウンファイルの連番を振り直し、
    ファイル名とファイル内の参照を更新する。
    """
    prompts_dir = 'prompts'
    try:
        # ディレクトリ内のファイルを取得し、エラーハンドリング
        all_files = os.listdir(prompts_dir)
    except FileNotFoundError:
        print(f"Error: Directory '{prompts_dir}' not found.")
        return

    # 連番付きのMarkdownファイル（例: 01_hoge.md, 10_fuga.md）をフィルタリングしてソート
    prompt_files = sorted([
        f for f in all_files
        if re.match(r'^\d{2,}_.*\.md$', f)
    ])

    if not prompt_files:
        print("No numbered prompt files found to refactor.")
        return

    # 旧プレフィックスから新プレフィックスへのマッピングを作成
    # 例: {"01_old_name": "00_old_name", "03_another": "01_another"}
    prefix_mapping = {}
    rename_plan = {}
    for i, filename in enumerate(prompt_files):
        match = re.match(r'^(\d{2,}_.*?)\.md$', filename)
        if not match:
            continue
        
        old_prefix = match.group(1)
        # '_'で分割し、最初の要素（古い連番）を捨てて新しい連番と結合
        name_part = '_'.join(old_prefix.split('_')[1:])
        new_prefix = f"{i:02d}_{name_part}"
        
        prefix_mapping[old_prefix] = new_prefix

        # ファイル名変更の計画を作成
        old_path = os.path.join(prompts_dir, filename)
        new_filename = f"{new_prefix}.md"
        new_path = os.path.join(prompts_dir, new_filename)
        if old_path != new_path:
            rename_plan[old_path] = new_path

    # すべてのプロンプトファイルの内容を更新
    for filename in prompt_files:
        filepath = os.path.join(prompts_dir, filename)
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
        except IOError as e:
            print(f"Error reading file {filepath}: {e}")
            continue

        new_content = content
        # マッピングに基づいてコンテンツ内のすべての旧プレフィックスを置換
        for old, new in prefix_mapping.items():
            new_content = new_content.replace(old, new)

        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Updated content in: {filepath}")
        except IOError as e:
            print(f"Error writing to file {filepath}: {e}")

    # ファイル名を変更
    for old_path, new_path in rename_plan.items():
        try:
            # git管理下であることを想定し、git mvを使用
            subprocess.run(['git', 'mv', old_path, new_path], check=True)
            print(f"Renamed: {old_path} -> {new_path}")
        except FileNotFoundError:
            # gitがない環境のためのフォールバック
            os.rename(old_path, new_path)
            print(f"Renamed (using os.rename): {old_path} -> {new_path}")
        except (subprocess.CalledProcessError, OSError) as e:
            print(f"Error renaming file {old_path} to {new_path}: {e}")

    print("\nRefactoring complete.")

if __name__ == "__main__":
    refactor_prompts()
