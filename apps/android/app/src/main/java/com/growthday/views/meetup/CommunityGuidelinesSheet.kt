package com.growthday.views.meetup

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Checkbox
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.SimpleHtmlTextComponent
import com.growthday.views.DynamicButton

@Composable
fun CommunityGuidelinesSheet(isFromRsvp: Boolean, onRSVP: () -> Unit) {
    if (isFromRsvp) {
        Scaffold(
            bottomBar = {
                CommunityGuidelinesBottomBar { onRSVP() }
            }
        ) {
            Box(
                modifier = Modifier
                    .fillMaxHeight(fraction = 0.95f)
                    .fillMaxWidth()
                    .padding(
                        top = it.calculateTopPadding(),
                        bottom = 16.dp,
                        start = 24.dp,
                        end = 24.dp
                    )
                    .verticalScroll(rememberScrollState())
            ) {
                CommunityGuidelinesContent()
            }
        }
    } else {
        Box(
            modifier = Modifier
                .fillMaxHeight(fraction = 0.95f)
                .fillMaxWidth()
                .padding(horizontal = 24.dp)
                .verticalScroll(rememberScrollState())
        ) {
            CommunityGuidelinesContent()
        }
    }
}

@Composable
private fun CommunityGuidelinesBottomBar(onRSVP: () -> Unit) {
    var isChecked by remember { mutableStateOf(false) }
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surfaceContainerLow)
            .padding(bottom = 48.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 12.dp, horizontal = 24.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxWidth()
            ) {
                Checkbox(
                    checked = isChecked,
                    onCheckedChange = { isChecked = it }
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = stringResource(R.string.guidelines_agree_text),
                    style = typography(textVariant = TextVariant.Body),
                )
            }

            DynamicButton(
                text = stringResource(R.string.agree_and_rsvp),
                isOutlined = false,
                isEnabled = isChecked,
                onClick = { onRSVP() },
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
private fun CommunityGuidelinesContent() {
    Column {
        Image(
            modifier = Modifier
                .fillMaxWidth()
                .size(width = 128.dp, height = 24.dp),
            painter = painterResource(id = R.drawable.logo_growthday),
            contentDescription = stringResource(R.string.logo_content_description),
        )

        Spacer(modifier = Modifier.height(24.dp))

        SimpleHtmlTextComponent(html = meetupGuidelinesContent)
    }
}

var meetupGuidelinesContent = """
<h1 id="-center-growth-meetup-community-guidelines-center-">
    <center>Meetups Community Guidelines</center>
</h1>
<p><br/></p>

<h4 id="welcome">Welcome</h4>
<p>
    Thank you for being a part of GrowthDay and for your interest in participating in Meetups, which provide
    LIVE video and audio spaces for private or public small group conversations and learning.
</p>
<p>
    <strong>By hosting or joining a Meetup, you understand and agree to the following community guidelines.</strong>
</p>
<p><br/></p>

<h4 id="what-are-growth-meetup-">What Are Meetups?</h4>
<p>
    Meetups are designed to be audio and video spaces for authentic conversation and expression about
    personal growth—where people can have fun, learn, make meaningful connections, and share life
    experiences with others around the world.
</p>
<p>
    Meetups can be private video or audio spaces to meet with your friends, family, teams, colleagues,
    masterminds, or accountability groups. Or, they might be public groups that you lead or join to discuss an
    area of passion, expertise, personal growth topic, or life experience with others.
</p>
<p>
    <strong>
        It’s important to our community that all participants are respectful of each other. Any hosts or
        participants who are rude, bully, spread hate, troll, incite violence or violent meetups, harass,
        speak or chat hateful language toward others, or encourage harm to any person or group, will be
        removed from our platform without refund at our team’s sole discretion.
    </strong>
</p>
<p>
    If you are a participant in a Meetup and you feel that any of these guidelines have not been respected,
    please contact <a href="mailto:support@growthday.com">support@growthday.com</a> or submit feedback via the Feedback tool in the platform.
</p>
<p><br/></p>

<h4 id="meetup-values">Meetup Values</h4>
<ul>
    <li>We love talking about personal growth and life’s journey together.</li>
    <li>We bring intention, good energy, kindness, and compassion into every interaction.</li>
    <li>We believe an open mindset and an open, positive attitude are essential elements of growth conversations.</li>
    <li>We love listening to and encouraging one another.</li>
    <li>
        We approach personal development and group communication as PROFESSIONALS. We believe that public
        discourse requires respect, openness, and care for others.
    </li>
    <li>We don’t harm, hate, insult, or speak negatively of others.</li>
</ul>
<p><br/></p>

<h4 id="meetup-community-guidelines-rules">Meetup Community Guidelines and Rules</h4>
<p>
    When you participate in GrowthDay Meetups, you agree to abide by the following guidelines and you also
    agree to not encourage others to violate these guidelines.
</p>
<ol>
    <li>You must use your real name, including both first and last name. We don’t allow fake names to hide behind.</li>
    <li>You must be at least 18 years of age to use Meetups (or older if required by your country).</li>
    <li>Don’t disrupt a host’s Group by overtaking the chat with spam or hurtful, rude, negative comments.</li>
    <li>
        Don’t spread false information, political agendas, divisive movements, or manipulative dialogue or
        spam. Meetups are about personal development, not politics or fake money promises.
    </li>
    <li>
        Don’t promote or post any illegal activity, spam, nudity, pornography or sexualized content or calls to action.
    </li>
    <li>Don’t promote self-harm or endanger the mental health, welfare, and wellbeing of yourself or any person or group.</li>
    <li>Don’t share other people’s personal information or intellectual property without permission.</li>
    <li>
        Do know that you will be removed from our platform if you bully, harass, spread hate, spam,
        troll/target others with mean comments or statements, use the platform for extremist ideologies or
        political conversation, show or post nudity, incite violence or violent acts or protest, engage in or
        encourage illegal behavior, or say or post any degrading comments about others. Under no
        circumstances will hateful or degrading comments based on race, religion, culture, age, sexual
        orientation, gender, political affiliation, or identity be tolerated. If we discover that you have
        done so in a Meetup, you will be removed from GrowthDay without notice, recourse, or
        refund at our sole discretion.
    </li>
    <li>
        Do not record, transcribe, reproduce, post, or make derivative works from information or
        recordings obtained from a Meetup unless you are authorized to do so by our platform.
    </li>
    <li>
        Respect everyone’s privacy. When discussing personal development and life’s journey, many
        people share private information, personal stories, relationship status, and other information that
        should be respected as private unless the person sharing states otherwise or is knowingly
        sharing in an open or recorded group. As a general rule, keep everyone’s information private and
        be respectful of their desires for privacy.
    </li>
</ol>
<p><br/></p>

<h4 id="reporting-liability-waiver-and-terms">Reporting, Liability Waiver, and Terms</h4>
<ul>
    <li>
        We cannot guarantee anything about the quality of communications in Meetups as they occur
        live. If you do not like a group or you are targeted or offended, leave immediately, and if
        necessary report your interaction to us. If you are a participant in a Meetup and you feel that any
        of these guidelines have not been respected, please contact <a href="mailto:support@growthday.com">support@growthday.com</a> or submit
        feedback via the Feedback tool in the platform. While not everyone will agree with our decisions
        regarding community or community guidelines, we reserve the right to make the decisions at our
        sole discretion in order to best manage this global platform.
    </li>
    <li>
        In some cases, we may monitor or record Meetups for quality assurance, spam checks, technical
        data, or to observe or capture any information as required by law enforcement.
    </li>
    <li>
        By using GrowthDay Meetups or any feature in GrowthDay, you agree that you are solely
        responsible for your interactions with other Meetup participants and you agree that GrowthDay
        has no liability or responsibility regarding those interactions or any interaction in GrowthDay
        platform or Meetups.
    </li>
    <li>We reserve the right to change these guidelines at any time.</li>
    <li>
        All use of GrowthDay Meetups guidelines and interactions fall under our general
        <a href="https://growthday.com/terms">terms of use and privacy policies</a>.
    </li>
</ul>
"""
