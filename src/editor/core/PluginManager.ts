import type {
  SlashCommandItem,
  TexidorDocument,
  TexidorPlugin,
  TexidorPluginApi,
  ToolbarActionItem,
} from './types';

export class PluginManager {
  private readonly plugins = new Map<string, TexidorPlugin>();
  private api: TexidorPluginApi | null = null;

  public attach(api: TexidorPluginApi): void {
    this.api = api;
    for (const plugin of this.plugins.values()) {
      plugin.onInit?.(api);
    }
  }

  public register(plugin: TexidorPlugin): void {
    if (this.plugins.has(plugin.name)) {
      this.unregister(plugin.name);
    }
    this.plugins.set(plugin.name, plugin);
    if (this.api) {
      plugin.onInit?.(this.api);
    }
  }

  public unregister(name: string): void {
    const existing = this.plugins.get(name);
    if (!existing) return;
    existing.onDestroy?.();
    this.plugins.delete(name);
  }

  public notifyChange(doc: TexidorDocument): void {
    for (const plugin of this.plugins.values()) {
      plugin.onDocumentChange?.(doc);
    }
  }

  public getSlashItems(): SlashCommandItem[] {
    const items: SlashCommandItem[] = [];
    for (const plugin of this.plugins.values()) {
      if (plugin.slashItems) items.push(...plugin.slashItems);
    }
    return items;
  }

  public getToolbarItems(): ToolbarActionItem[] {
    const items: ToolbarActionItem[] = [];
    for (const plugin of this.plugins.values()) {
      if (plugin.toolbarItems) items.push(...plugin.toolbarItems);
    }
    return items;
  }

  public list(): TexidorPlugin[] {
    return Array.from(this.plugins.values());
  }

  public dispose(): void {
    for (const plugin of this.plugins.values()) {
      plugin.onDestroy?.();
    }
    this.plugins.clear();
  }
}
