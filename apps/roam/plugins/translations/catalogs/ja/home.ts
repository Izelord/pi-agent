// Japanese catalog for pi.home.

import { formatNumber, type MessagesOf, type Translation } from "@earendil-works/pi-roam/v1";
import type { messages } from "@earendil-works/pi-roam/v1/home";

const LIST = new Intl.ListFormat("ja", { type: "conjunction" });

export const catalog = {
	namespace: "pi.home",
	locale: "ja",
	messages: {
		app: "ホーム",
		taglineCraft: "何でも作れる",
		taglineWith: "誰とでも",
		taglineWhere: "どこでも",
		// Japanese puts "with anyone, anywhere" before the verb phrase.
		tagline: (phrases: readonly string[]) => `${phrases[1]}、${phrases[2]}、${phrases[0]}`,
		heroLabel: (line: string) => `Pi Roam：${line}`,
		coding: "コーディング",
		ready: "準備完了",
		mapLabel: "自分のPi：アプリと、グローバルにあるアイテム",
		slotLabel: "モデルプロバイダー：追加中のアイテム",
		addingProvider: "アイテム（モデルプロバイダー）を追加しています。",
		othersLine: (names: readonly string[]) => `グローバルには、すでに${LIST.format(names)}などのアイテムもあります。`,
		showInGlobal: (name: string) => `${name}：グローバルで表示`,
		addedLine: (name: string) =>
			`グローバルに${name}を追加しました。下位のすべてのプロジェクトとセッションがこれを継承します。`,
		notSetUp: "未設定",
		onlyThisDevice: "このデバイスのみ",
		comingSoon: "近日公開",
		pickProvider: "モデルプロバイダーを選択",
		signInOpenRouter: "OpenRouterでサインイン",
		moreProviders: "その他のモデルプロバイダー",
		allProviders: "すべてのモデルプロバイダー",
		orCompatible: "または互換エンドポイント",
		showAllProviders: "すべてのモデルプロバイダーを表示",
		showFewerProviders: "表示するモデルプロバイダーを減らす",
		waitingSignIn: "サインインを待っています…",
		cancel: "キャンセル",
		signedInModels: (count: number) => `サインイン済み · ${formatNumber(count)}個のモデル`,
		signedIn: "サインイン済み",
		connected: "接続済み",
		sessionDefaults: "セッションの既定値",
		global: "グローバル",
		continue: "続行",
		on: "オン",
		welcome: (name: string) => `ようこそ、${name}さん`,
		squareInherited: (name: string) => `${name}（継承）`,
		squareDisabledHere: (name: string) => `${name}（ここでは無効）`,
		models: "モデル",
		loadingModels: "モデルを読み込み中…",
		modelsUnavailable: "モデルを利用できません",
		noModels: "利用できるモデルはありません",
		modelsCount: (count: number) => `${formatNumber(count)}個のモデル`,
		addProvider: "プロバイダーを追加",
		addMoreProviders: "プロバイダーをさらに追加",
		backToModels: "モデルに戻る",
		guestLead: "共有されたものをアプリで開く",
		guestNothing: "このPiで自分と共有されているものはまだありません。",
	} satisfies Partial<MessagesOf<typeof messages>>,
} satisfies Translation;
