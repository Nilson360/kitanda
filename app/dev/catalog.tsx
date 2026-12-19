import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  Button,
  Checkbox,
  Chip,
  HeaderBar,
  InfoTile,
  KitandaLogo,
  NoticeCard,
  ProgressBar,
  ProgressDots,
  RatingStars,
  Segmented,
  Stepper,
  Tag,
  TextField,
  Toggle,
} from '@/components';
import { useTranslation } from '@/i18n/I18nProvider';
import { colors, fonts } from '@/theme/tokens';

export default function DevCatalogScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [toggle, setToggle] = useState(true);
  const [checked, setChecked] = useState(true);
  const [servings, setServings] = useState(4);
  const [seg, setSeg] = useState<'a' | 'b'>('a');
  const [stars, setStars] = useState(4);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('dev.catalogTitle')}
        onBack={() => router.back()}
        backLabel={t('common.back')}
      />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 60 }}>
        <KitandaLogo size="lg" />
        <Button title="Primary" onPress={() => {}} />
        <Button title="Secondary" variant="secondary" onPress={() => {}} />
        <Button title="Gold" variant="gold" onPress={() => {}} />
        <Button title="Outline ink" variant="outline-ink" onPress={() => {}} />
        <Button title="Danger" variant="danger" onPress={() => {}} />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="Default" onPress={() => {}} />
          <Chip label="Selected" selected onPress={() => {}} />
          <Chip label="Soft" variant="selected-soft" showCheck onPress={() => {}} />
          <Chip label="+ Dashed" variant="dashed" onPress={() => {}} />
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Tag label="Gold" variant="gold" />
          <Tag label="Red" variant="red" />
        </View>

        <Segmented
          value={seg}
          onChange={setSeg}
          options={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
          ]}
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Toggle value={toggle} onValueChange={setToggle} accessibilityLabel="Toggle" />
          <Checkbox checked={checked} onToggle={() => setChecked((c) => !c)} />
          <Stepper
            value={servings}
            onChange={setServings}
            decrementLabel="-"
            incrementLabel="+"
          />
        </View>

        <RatingStars value={stars} onChange={setStars} />
        <ProgressBar percent={65} />
        <ProgressDots total={3} active={1} />

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <InfoTile label={t('recipe.timeLabel')} value="1h30" />
          <InfoTile label={t('recipe.difficultyLabel')} value={t('difficulties.media')} />
          <InfoTile label={t('recipe.costLabel')} value={t('costs.medio')} />
        </View>

        <NoticeCard tone="gold" title="Gold Notice" body="Example notice card." />
        <NoticeCard tone="red" title="Red Notice" body="Example error card." />

        <TextField label="Email" type="email" placeholder="nome@exemplo.com" />
        <TextField label="Password" type="password" error="Example error" />
        <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.subtle }}>
          Kitanda Design System
        </Text>
      </ScrollView>
    </View>
  );
}
